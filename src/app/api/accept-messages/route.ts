/** @format */

import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/options';
import dbConnect from '@/lib/dbConnect';
import UserModel from '@/model/user';
import { User } from 'next-auth';
import { get } from 'http';

export async function POST(request: Request) {
  await dbConnect();
  const session = await getServerSession(authOptions);
  const user: User = session?.user as User;
  if (!session || !session.user) {
    return Response.json(
      { success: false, message: 'Not Authenticated' },
      { status: 401 }
    );
  }
  const userId = user._id;
  const { acceptingMessages } = await request.json();
  try {
    const dbUser = await UserModel.findByIdAndUpdate(
      userId,
      {
        isAcceptingMessages: acceptingMessages,
      },
      { new: true }
    );
    if (!dbUser) {
      return Response.json(
        { success: false, message: 'Not Authenticated' },
        { status: 401 }
      );
    }
    return Response.json(
      {
        success: false,
        message: 'Message Accpetance status updated successfully',
        dbUser,
      },
      { status: 401 }
    );
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: 'Failed to update user status to accepted messages',
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  await dbConnect();
  const session = await getServerSession(authOptions);
  const user: User = session?.user as User;
  if (!session || !session.user) {
    return Response.json(
      { success: false, message: 'Not Authenticated' },
      { status: 401 }
    );
  }
  const userId = user._id;
  try {
    const foundedUser = await UserModel.findById(userId);
    if (!foundedUser) {
      return Response.json(
        { success: false, message: 'Failed to found the user' },
        { status: 404 }
      );
    }
    return Response.json(
      {
        success: true,
        isAcceptingMessages: foundedUser.isAcceptingMessages,
        message: 'User fetched successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: 'Error in getting message acceptance status',
      },
      { status: 500 }
    );
  }
}
