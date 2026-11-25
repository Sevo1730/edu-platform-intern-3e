import { createUploadthing, type FileRouter } from 'uploadthing/next';

const f = createUploadthing();

export const ourFileRouter = {
  profileImage: f({ image: { maxFileSize: '4MB', maxFileCount: 1 } })
    .onUploadComplete(({ file }) => {
      return { url: file.ufsUrl };
    }),
  lessonFile: f({
    pdf:   { maxFileSize: '2GB' },
    video: { maxFileSize: '2GB' },
    image: { maxFileSize: '2GB' },
    blob:  { maxFileSize: '2GB' },
    audio: { maxFileSize: '2GB' },
    text:  { maxFileSize: '2GB' },
  }).onUploadComplete(({ file }) => {
    return { url: file.ufsUrl };
  }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
