import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import dotenv from 'dotenv';

dotenv.config();
const app = express();
const port = 3000;
app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));


const db= new pg.Client({
  user:process.env.DB_USER,
  host:process.env.DB_HOST,
  database:process.env.DB_DATABASE,
  password:process.env.DB_PASSWORD ,
  port:process.env.DB_PORT

});
db.connect();


//-------------------------------------------------get routes-------------------------------------------------------------------


app.get("/", (req, res) => {
  res.render("register.ejs");
});


app.get("/testhome",async(req,res)=>{
  const testType=req.query.type;
  //console.log(testType);
  const allowedTests=["aptitude","java","dbms"];
   if(allowedTests.includes(testType))
   {
     res.render(testType);
   }
   else{
     res.send("Invalid test type");
   }
});

app.get("/signInPage",(req,res)=>{
    res.render("sigin");
});






//-------------------------------------post routes -----------------------------------------------------------------------

app.post("/test",async(req,res)=>{
  
  const difficulty=req.body.difficulty;
  console.log(difficulty);
  const game=req.body.gameType;
  
  console.log(game);
  const queryResult = await db.query("SELECT * FROM aptitude_questions WHERE id = 1");
  const questionInfo=queryResult.rows[0]; 
  console.log(questionInfo.question);
  res.render(game,{questionInfo});  
});

app.post("/register",async(req,res)=>{
    const userName = req.body.userName;
    const mailId=req.body.email;
    const pass =req.body.pass;
    //console.log(userName);
    //console.log(mailId);
    //console.log(pass);
    
    try{
      const result = await db.query("INSERT INTO  users(username,email,password) values($1,$2,$3)",
        [userName,mailId,pass]);

      const result1= await db.query("SELECT * FROM users WHERE username=$1",[userName]);
      const userDetails=result1.rows[0];
      console.log(userDetails)
      res.render("home.ejs",{userDetails});
    }
    catch(error)
    {
      if(error.code==="23505"&&error.constraint==="users_email_key")
      {
        res.send("User MailID is already exist,try diffent mailId");
      }
      else if(error.code==="23505"&&error.constraint==="users_username_key")
      {
        res.send("UserName is already exist,try different one");
      }
      console.log(error);
    }
   
});

app.post("/signIn",async(req,res)=>{
    const userName =req.body.userName;
    const pass=req.body.pass;
    try{
      const result1= await db.query("SELECT * FROM users WHERE username=$1",[userName]);
      const userDetails=result1.rows[0];
      console.log(userDetails)
      res.render("home.ejs",{userDetails});  
    }
    catch(error)
    {
        console.log(error);
    }
});





app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});