/** @format */
'use client';
import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useDebounceValue, useDebounceCallback } from 'usehooks-ts';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { signUpSchema } from '@/schemas/signUpSchema';
import axios, { AxiosError } from 'axios';
import { ApiResponse } from '@/types/ApiResponse';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function Page() {
  const [username, setUsername] = useState('');
  const [usrnameMessage, setusernameMessage] = useState('');
  const [isCheckingUsername, setisCheckingUsername] = useState(false);
  const [isSubmitting, setisSubmitting] = useState(false);

  const debounced = useDebounceCallback(setUsername, 300);
  const { toast } = useToast();
  const router = useRouter();

  //zod implementation
  const form = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    const checkUsernameUnique = async () => {
      if (username) {
        setisCheckingUsername(true);
        setusernameMessage('');
      }
      try {
        const response = await axios.get(
          `/api/check-username-unique?username=${username}`
        );
        console.log('response is ==>', response);
        setusernameMessage(response.data.message);
      } catch (error) {
        const axiosError = error as AxiosError<ApiResponse>;
        setusernameMessage(
          axiosError.response?.data?.message || 'Error checking username'
        );
      } finally {
        setisCheckingUsername(false);
      }
    };
    checkUsernameUnique();
  }, [username]);

  const onSubmit = async (data: z.infer<typeof signUpSchema>) => {
    setisSubmitting(true);
    try {
      const response = await axios.post<ApiResponse>('/api/sign-up', data);
      toast({
        title: 'Success',
        description: response.data.message,
      });
      router.replace(`verify/${username}`);
      setisSubmitting(false);
    } catch (error) {
      console.error('Error in sign up of user' + error);
      const axiosError = error as AxiosError<ApiResponse>;
      let errorMessage = axiosError.response?.data?.message;
      toast({
        title: 'Signup failed',
        description: errorMessage,
        // variant: 'destructive',
      });
      setisSubmitting(false);
    }
  };
  return (
    <div className='flex justify-center items-center min-h-screen bg-orange-100'>
      <div className='w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md'>
        <div className='text-center bg-amber-900'>
          <h1 className='text-4xl font-extrabold tracking-tight lg:text-5xl mb-6 bg-orange-900'>
            Join Mystery Message
          </h1>
          <p className='mb-4 text-muted-foreground'>
            Sign -up to start your anonymous adventure
          </p>
        </div>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-6'>
            <FormField
              name='username'
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='username'
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        debounced(e.target.value);
                      }}
                    />
                  </FormControl>
                  {isCheckingUsername && <Loader2 className='animate-spin' />}
                  <p
                    className={`test-sm  ${usrnameMessage === 'Username is unique' ? 'text-green-500' : 'text-red-500'}`}>
                    {usrnameMessage}
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name='email'
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='email'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name='password'
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input
                      type='password'
                      placeholder='password'
                      {...field}
                    />
                  </FormControl>
                  <p>test {username}</p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type='submit'
              disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className='mr-2 h-4 animate-spin w-full' /> Please
                  wait
                </>
              ) : (
                'Sign Up'
              )}
            </Button>
          </form>
          <div className='text-center mt-4'>
            <p>
              Already a member?{' '}
              <Link
                href='/sign-in'
                className='text-blue-600 hover:text-blue-800'>
                Sign in
              </Link>
            </p>
          </div>
        </Form>
      </div>
    </div>
  );
}
