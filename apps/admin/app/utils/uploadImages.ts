/**
 * Uploads files one by one, so that image ids follow the order of the files.
 * `createImage` registers a file and returns its id and a presigned upload URL.
 */
export async function uploadImages(
  files: File[],
  createImage: (input: { fileName: string }) => Promise<{ id: number; url: string }>,
) {
  const imageIds: number[] = [];

  for (const file of files) {
    const { id, url } = await createImage({ fileName: file.name });
    await $fetch(url, {
      method: 'PUT',
      body: file.slice(),
      headers: { 'Content-Type': file.type },
    });
    imageIds.push(id);
  }

  return imageIds;
}
