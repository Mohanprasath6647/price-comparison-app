import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

console.log('EMAIL USER:', process.env.EMAIL_USER);
console.log('EMAIL PASS EXISTS:', !!process.env.EMAIL_PASS);

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

transporter.verify((error) => {
  if (error) {
    console.log('Mail Error ❌', error.message);
  } else {
    console.log('Mail Server Ready ✅');
  }
});

export default transporter;