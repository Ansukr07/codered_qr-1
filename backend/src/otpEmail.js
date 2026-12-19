const nodemailer=require('nodemailer');
const config=require('./config');

function hasSmtp(){return Boolean(config.smtpHost&&config.smtpUser&&config.smtpPass&&config.smtpFrom);}
async function sendOtp(email,code){
  const transport=nodemailer.createTransport({host:config.smtpHost,port:config.smtpPort,secure:config.smtpPort===465,auth:{user:config.smtpUser,pass:config.smtpPass}});
  await transport.sendMail({from:config.smtpFrom,to:email,subject:'Your CodeRed login code',text:`Your CodeRed login code is ${code}. If you did not request this code, you can ignore this email.`});
}
module.exports={hasSmtp,sendOtp};
