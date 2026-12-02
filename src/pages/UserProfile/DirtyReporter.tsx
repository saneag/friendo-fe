import React from 'react';
import { useFormikContext } from 'formik';

const DirtyReporter = ({
  onChange,
}: {
  onChange: (dirty: boolean) => void;
}) => {
  const { dirty } = useFormikContext();
  React.useEffect(() => onChange(dirty), [dirty, onChange]);
  return null;
};

export default DirtyReporter;
