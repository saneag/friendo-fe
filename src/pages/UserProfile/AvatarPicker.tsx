import React from 'react';
import { Camera } from 'lucide-react';

import { Components } from 'components';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png'];

interface IProps {
  avatar: string;
  onFile: (file?: File) => void;
}

const AvatarPicker = ({ avatar, onFile }: IProps) => {
  const [isDragging, setIsDragging] = React.useState(false);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        onFile(e.dataTransfer.files[0]);
      }}
      className={`mb-4 flex items-center gap-4 rounded-2xl border-2 border-dashed p-3 transition ${
        isDragging ? 'border-blue-500 bg-blue-50' : 'border-transparent'
      }`}
    >
      <Components.ImageRenderer
        imageUrl={avatar}
        type="userAvatar"
        alt="Your avatar"
        className="size-20 rounded-full object-cover"
      />
      <div className="flex flex-col items-start gap-1">
        <label
          htmlFor="avatar-file"
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <Camera className="size-4" />
          Change photo
        </label>
        <span className="text-xs text-gray-500">
          or drag and drop a JPG or PNG here
        </span>
      </div>
      <input
        id="avatar-file"
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        className="sr-only"
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
};

export default AvatarPicker;
