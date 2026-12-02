import React from 'react';
import { motion } from 'framer-motion';
import { Form, Formik } from 'formik';
import { LoaderCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

import axios from 'services/axios.service';
import { getApiErrorMessage } from 'utils/apiError';
import { useDocumentTitle } from 'utils/useDocumentTitle';

import { FormikFields, ApiError } from '../Login/FormikFields';
import { ForgotPasswordSchema } from '../Login/FormikSchemas';

const ForgotPassword = () => {
  useDocumentTitle('Forgot password');

  const [error, setError] = React.useState('');
  const [sentTo, setSentTo] = React.useState('');

  return (
    <main className="flex min-h-screen flex-wrap content-center justify-center bg-blue-950">
      <motion.div
        initial={{ opacity: 0, y: -100 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl bg-white shadow-2xl shadow-sky-400/40 max-sm:w-full sm:w-8/12 md:w-6/12 xl:w-4/12"
      >
        {sentTo ? (
          <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
            <h1 className="text-2xl font-bold text-gray-700">
              Check your email
            </h1>
            <p className="text-gray-500">
              If an account exists for <strong>{sentTo}</strong>, we sent a link
              to reset the password. It expires in 1 hour.
            </p>
            <Link to="/login" className="font-bold text-blue-700 underline">
              Back to login
            </Link>
          </div>
        ) : (
          <Formik
            initialValues={{ email: '' }}
            validationSchema={ForgotPasswordSchema}
            onSubmit={async ({ email }) => {
              setError('');
              try {
                await axios.post('/user/forgotPassword', { email });
                setSentTo(email);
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
                <h1 className="mb-2 w-9/12 text-center text-2xl font-bold text-gray-700">
                  Forgot password
                </h1>
                <p className="mb-4 w-9/12 text-center text-gray-500">
                  Enter your email and we will send you a link to reset your
                  password.
                </p>
                <FormikFields
                  value={'email'}
                  placeholder={'example@example.com'}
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
                  Send link
                </button>
                <Link
                  to="/login"
                  className="mt-4 self-center font-bold text-blue-700 underline"
                >
                  Back to login
                </Link>
              </Form>
            )}
          </Formik>
        )}
      </motion.div>
    </main>
  );
};

export default ForgotPassword;
