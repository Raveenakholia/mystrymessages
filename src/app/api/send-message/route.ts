/** @format */

import UserModel from '@/model/user';
import dbConnect from '@/lib/dbConnect';
import { Message } from '@/model/user';
import { createDecipheriv } from 'crypto';
import { create } from 'domain';

export async function POST(request: Request) {
  await dbConnect();

  const { username, content } = await request.json();
  try {
    const user = await UserModel.findOne({ username });
    if (!user) {
      return Response.json(
        { success: true, messages: 'User not found' },
        { status: 404 }
      );
    }
    if (!user.isAcceptingMessages) {
      return Response.json(
        { success: false, messages: 'User is not accepting messages' },
        { status: 403 }
      );
    }
    const newMessage = { content, createdAt: new Date() };
    user.messages.push(newMessage as Message);
    await user.save();
    return Response.json(
      { success: true, messages: 'message sent successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.log(error);
    return Response.json(
      { success: false, messages: 'internal server error' },
      { status: 500 }
    );
  }
}
