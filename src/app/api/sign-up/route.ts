/** @format */

import dbConnect from '@/lib/dbConnect';
import UserModel from '@/model/user';
import bcrypt from 'bcryptjs';
import { sendVerificationEmail } from '@/helpers/sendVerificationEmail';

export async function POST(request: Request) {
  await dbConnect();
  try {
    const { username, email, password } = await request.json();
    if (!username || !email || !password) {
      return Response.json(
        {
          success: false,
          message: 'Missing required fields',
          missing: {
            username: !username,
            email: !email,
            password: !password,
          },
        },
        { status: 400 }
      );
    }
    const exisitingUserVerifiedByUsename = await UserModel.findOne({
      username,
      isVerified: false,
    });
    if (exisitingUserVerifiedByUsename) {
      return Response.json(
        { success: false, message: 'Username already exists' },
        { status: 400 }
      );
    }

    const existingUserByEmail = await UserModel.findOne({ email });
    const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();
    if (existingUserByEmail) {
      if (existingUserByEmail.isVerified) {
        return Response.json(
          { success: false, message: 'user is already exist with this email' },
          { status: 401 }
        );
      } else {
        console.log('Password type:', typeof password);
        const hashedPassword = await bcrypt.hash(password, 10);
        existingUserByEmail.password = hashedPassword;
        existingUserByEmail.verifyCode = verifyCode;
        existingUserByEmail.verifyCodeExpiry = new Date(Date.now() + 3600000); // 1 hour from now
        await existingUserByEmail.save();
      }
    } else {
      const hashedPassword = await bcrypt.hash(password, 10);
      const exipryDate = new Date();
      exipryDate.setHours(exipryDate.getHours() + 1);

      const newYUser = new UserModel({
        username,
        email,
        password: hashedPassword,
        verifyCode,
        verifyCodeExpiry: exipryDate,
        isVerified: false,
        isAcceptingMessages: true,
        messages: [],
      });
      await newYUser.save();
    }
    // send verification email
    const emailResponse = await sendVerificationEmail(
      email,
      username,
      verifyCode
    );
    if (!emailResponse.success) {
      return Response.json(
        { success: false, message: emailResponse.message },
        { status: 500 }
      );
    }
    return Response.json(
      {
        success: true,
        message: 'User Registered Successfully. Please verify your email',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error in Registering User:', error);
    return Response.json(
      { success: false, message: 'Error in Registering User' },
      { status: 500 }
    );
  }
}
