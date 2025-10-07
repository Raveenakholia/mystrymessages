/** @format */

import dbConnect from '@/lib/dbConnect';
import UserModel from '@/model/user';
import { success, z } from 'zod';
import { userNameValidation } from '@/schemas/signUpSchema';

const UsernameQuerySchema = z.object({
  username: userNameValidation,
});

export async function GET(request: Request) {
  //todo use this in all other routes

  await dbConnect();
  try {
    const searchParams = new URL(request.url).searchParams;
    const queryParam = {
      username: searchParams.get('username'),
    };
    if (!queryParam.username) {
      return Response.json(
        {
          success: false,
          message: 'Username query parameter is required',
        },
        { status: 400 }
      );
    }
    //validate with zod
    const result = UsernameQuerySchema.safeParse(queryParam);
    console.log('Validation result:', result);
    if (!result.success) {
      const usernameErrors = result.error.format().username?._errors || [];

      return Response.json(
        {
          success: false,
          message: 'Invalid Query Parameter',
          errors: usernameErrors,
        },
        { status: 400 }
      );
    }
    const { username } = result.data;
    const existingVerifiedUser = await UserModel.findOne({
      username,
      isVerified: true,
    });
    const existingnotVerifiedUser = await UserModel.findOne({
      username,
      isVerified: false,
    });
    if (existingVerifiedUser) {
      return Response.json(
        {
          success: false,
          isUnique: false,
          message: 'Username is already taken',
        },
        { status: 400 }
      );
    }
    if (existingnotVerifiedUser) {
      return Response.json(
        {
          success: false,
          isUnique: false,
          message: 'Username is taken but not verified',
        },
        { status: 200 }
      );
    }
    return Response.json(
      { success: true, isUnique: true, message: 'Username is Unique' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error checking username uniqueness:', error);
    return Response.json(
      { success: false, message: 'Error checking username' },
      { status: 500 }
    );
  }
}
