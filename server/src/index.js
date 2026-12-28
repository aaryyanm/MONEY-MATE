import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { MongoClient, ObjectId } from 'mongodb';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { fileURLToPath } from 'node:url';
import { fresh, applyAction, badge } from './model.js';
const secret=process.env.JWT_SECRET;
if(!secret || secret.length<32 || secret.startsWith('replace-with')) throw new Error('Configure JWT_SECRET before starting.');
if(!process.env.MONGODB_URI) throw new Error('Configure MONGODB_URI before starting.');
const dbClient=new MongoClient(process.env.MONGODB_URI);
await dbClient.connect();
const users=dbClient.db(process.env.MONGODB_DB||'moneymate').collection('users');
await users.createIndex({email:1},{unique:true});
const app=express();
app.disable('x-powered-by');
app.use(helmet({contentSecurityPolicy:{directives:{'style-src':["'self'","'unsafe-inline'"]}}}));
app.use(express.json({limit:'16kb'}));
app.use('/api',rateLimit({windowMs:60_000,limit:120}));
const authLimit=rateLimit({windowMs:15*60_000,limit:20});
const token=id=>jwt.sign({sub:String(id)},secret,{expiresIn:'12h',algorithm:'HS256'});
const credentials=(body={})=>{
 const email=typeof body.email==='string'?body.email.trim().toLowerCase():'';
 const password=body.password;
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||typeof password!=='string'||password.length<10||Buffer.byteLength(password)>72)throw new Error('Use a valid email and a password of 10–72 bytes.');
 return {email,password};
};
app.post('/api/signup',authLimit,async(req,res,next)=>{
 let c; try{c=credentials(req.body)}catch(e){return res.status(400).json({error:e.message})}
 try{
 const name=typeof req.body.name==='string'?req.body.name.trim().slice(0,40):'';
 if(!name)return res.status(400).json({error:'Name required.'});
 const r=await users.insertOne({name,email:c.email,passwordHash:await bcrypt.hash(c.password,12),state:fresh(),leaderboard:false});
 res.status(201).json({token:token(r.insertedId)});
 }catch(e){if(e.code===11000)return res.status(409).json({error:'Account already exists.'});next(e)}
});
app.post('/api/login',authLimit,async(req,res,next)=>{
 try{let c;try{c=credentials(req.body)}catch{return res.status(400).json({error:'Invalid credentials.'})}
 const u=await users.findOne({email:c.email});
 if(!u||!await bcrypt.compare(c.password,u.passwordHash))return res.status(401).json({error:'Invalid credentials.'});
 res.json({token:token(u._id)});
 }catch(e){next(e)}
});
app.use('/api', (req,res,next)=>{
 try{const t=req.headers.authorization?.replace(/^Bearer /,'');const p=jwt.verify(t,secret,{algorithms:['HS256']});req.userId=new ObjectId(p.sub);next()}catch{res.status(401).json({error:'Please sign in.'})}
});
app.get('/api/me',async(req,res)=>{
 const u=await users.findOne({_id:req.userId},{projection:{passwordHash:0,email:0}});
 if(!u)return res.status(404).json({error:'Account not found.'});
 res.json({name:u.name,state:u.state,leaderboard:u.leaderboard,badge:badge(u.state.points)});
});
app.post('/api/action',async(req,res)=>{
 const u=await users.findOne({_id:req.userId});
 if(!u)return res.status(404).json({error:'Account not found.'});
 let state;try{state=applyAction(u.state,req.body)}catch(e){return res.status(400).json({error:e.message})}
 const updated=await users.updateOne({_id:req.userId,'state.version':u.state.version},{$set:{state}});
 if(!updated.modifiedCount)return res.status(409).json({error:'State changed. Refresh and try again.'});
 res.json({state,badge:badge(state.points)});
});
app.post('/api/privacy',async(req,res)=>{
 if(typeof req.body.enabled!=='boolean')return res.status(400).json({error:'Invalid preference.'});
 await users.updateOne({_id:req.userId},{$set:{leaderboard:req.body.enabled}});
 res.json({enabled:req.body.enabled});
});
app.get('/api/leaderboard',async(req,res)=>{
 const rows=await users.find({leaderboard:true},{projection:{'state.points':1}}).sort({'state.points':-1,_id:1}).limit(10).toArray();
 res.json(rows.map(x=>({alias:'Mate-'+String(x._id).slice(-6),points:x.state.points,you:x._id.equals(req.userId)})));
});
app.use('/api',(req,res)=>res.status(404).json({error:'Not found.'}));
const web=fileURLToPath(new URL('../../client/dist/',import.meta.url));
app.use(express.static(web));
app.get('/',(req,res)=>res.sendFile(web+'index.html'));
app.use((err,req,res,next)=>{console.error('Request failed:',err.name);res.status(500).json({error:'Something went wrong.'})});
const server=app.listen(Number(process.env.PORT)||4000,()=>console.log('MoneyMate API ready.'));
process.on('SIGTERM',()=>server.close(async()=>{await dbClient.close();process.exit(0)}));
