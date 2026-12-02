import React from 'react';

import axios from 'services/axios.service';
import { useDocumentTitle } from 'utils/useDocumentTitle';

interface IVersion {
  commit: string;
  builtAt: string | null;
  environment?: string;
}

const formatBuiltAt = (value: string | null | undefined) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return 'unknown';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'medium',
  }).format(date);
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between gap-4 text-sm">
    <dt className="text-gray-500">{label}</dt>
    <dd className="font-mono text-gray-900">{value}</dd>
  </div>
);

const Card = ({ title, version }: { title: string; version: IVersion }) => (
  <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
    <h2 className="mb-4 text-lg font-semibold text-gray-900">{title}</h2>
    <dl className="flex flex-col gap-2">
      <Row label="Commit" value={version.commit} />
      <Row label="Built" value={formatBuiltAt(version.builtAt)} />
      {version.environment && (
        <Row label="Environment" value={version.environment} />
      )}
    </dl>
  </section>
);

const frontendVersion: IVersion = {
  commit: __APP_COMMIT__,
  builtAt: __APP_BUILT_AT__ || null,
};

const apiRoot = (import.meta.env.VITE_API_URL || '/api/hf').replace(
  /\/hf$/,
  '',
);

const Version = () => {
  useDocumentTitle('Version');
  const [backend, setBackend] = React.useState<IVersion | null>(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    axios
      .get<IVersion>('/version', { baseURL: apiRoot })
      .then((response) => setBackend(response.data))
      .catch(() => setFailed(true));
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900">Version</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Frontend" version={frontendVersion} />
        {backend ? (
          <Card title="Backend" version={backend} />
        ) : (
          <section className="rounded-2xl bg-white p-6 text-sm text-gray-500 shadow-sm ring-1 ring-gray-200">
            {failed ? 'Could not load the backend version.' : 'Loading...'}
          </section>
        )}
      </div>
    </main>
  );
};

export default Version;
