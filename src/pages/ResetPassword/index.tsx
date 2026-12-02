import React from 'react';
import { motion } from 'framer-motion';
import { Form, Formik } from 'formik';
import { LoaderCircle } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

import axios from 'services/axios.service';
import { getApiErrorMessage } from 'utils/apiError';
import { useDocumentTitle } from 'utils/useDocumentTitle';

import { FormikFields, ApiError } from '../Login/FormikFields';
import { ResetPasswordSchema } from '../Login/FormikSchemas';

const ResetPassword = () => {
  useDocumentTitle('Reset password');

  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [error, setError] = React.useState('');
  const [done, setDone] = React.useState(false);

  return (
    <main className="flex min-h-screen flex-wrap content-center justify-center bg-blue-950">
      <motion.div
        initial={{ opacity: 0, y: -100 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl bg-white shadow-2xl shadow-sky-400/40 max-sm:w-full sm:w-8/12 md:w-6/12 xl:w-4/12"
      >
        {done || !token ? (
          <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
            <h1 className="text-2xl font-bold text-gray-700">
              {done ? 'Password changed' : 'Invalid link'}
            </h1>
            <p className="text-gray-500">
              {done
                ? 'You can now log in with your new password.'
                : 'This reset link is missing its token. Please request a new one.'}
            </p>
            <Link
              to={done ? '/login' : '/forgot-password'}
              className="font-bold text-blue-700 underline"
            >
              {done ? 'Go to login' : 'Request a new link'}
            </Link>
          </div>
        ) : (
          <Formik
            initialValues={{ password: '', confirmPassword: '' }}
            validationSchema={ResetPasswordSchema}
            onSubmit={async ({ password }) => {
              setError('');
              try {
                await axios.post('/user/resetPassword', { token, password });
                setDone(true);
              } catch (e) {
                setError(
                  getApiErrorMessage(e, 'Something went wrong with server'),
                );
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form
                aria-busy={isSubmitting}
                className="flex size-full flex-col flex-wrap content-center justify-center rounded-2xl py-6"
              >
                <h1 className="mb-4 w-9/12 text-center text-2xl font-bold text-gray-700">
                  Choose a new password
                </h1>
                <FormikFields
                  value={'password'}
                  placeholder={'At least 6 characters'}
                  type={'password'}
                />
                <FormikFields
                  value={'confirmPassword'}
                  placeholder={'Repeat your password'}
                  type={'password'}
                />
                {error && <ApiError value={error} />}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-5/12 items-center justify-center gap-2 self-center rounded-full border-b-4 border-blue-900 bg-linear-to-r from-blue-500 to-blue-800 p-2 text-xl text-white shadow-lg shadow-blue-900/25 transition-[translate,border-width,box-shadow] duration-75 active:translate-y-1 active:border-b-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting && (
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-5 animate-spin"
                    />
                  )}
                  Reset password
                </button>
                <Link
                  to="/forgot-password"
                  className="mt-4 self-center font-bold text-blue-700 underline"
                >
                  Request a new link
                </Link>
              </Form>
            )}
          </Formik>
        )}
      </motion.div>
    </main>
  );
};

export default ResetPassword;
