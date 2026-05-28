import { ImageSource, knownFolders, path } from '@nativescript/core';
import * as imagepicker from '@nativescript/imagepicker';

async function selectionToTempPath(selection: any, index: number): Promise<string> {
  if (selection?.path && typeof selection.path === 'string') {
    return selection.path;
  }

  const asset = selection?.asset || selection;
  const source = await ImageSource.fromAsset(asset as any);
  const folder = knownFolders.temp();
  const filePath = path.join(folder.path, `picked_${Date.now()}_${index}.jpg`);
  await source.saveToFileAsync(filePath, 'jpg');
  return filePath;
}

export async function pickImages(multiple = true): Promise<string[]> {
  const context = imagepicker.create({
    mode: multiple ? 'multiple' : 'single',
    mediaType: (imagepicker as any).ImagePickerMediaType?.Image,
  });

  const authorization = await context.authorize();
  if (authorization && (authorization as any).authorized === false) {
    throw new Error('Нет доступа к галерее. Разреши доступ к фото в настройках Android.');
  }

  const selection = (await context.present()) || [];
  const items = multiple ? selection : selection.slice(0, 1);
  const result: string[] = [];

  for (let index = 0; index < items.length; index += 1) {
    result.push(await selectionToTempPath(items[index], index));
  }

  return result;
}
