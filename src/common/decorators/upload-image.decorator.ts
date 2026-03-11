import { FileTypeValidator, MaxFileSizeValidator, ParseFilePipe, UploadedFile } from '@nestjs/common';

export function UploadImage(): ParameterDecorator {
  return UploadedFile(
    new ParseFilePipe({
      validators: [
        new MaxFileSizeValidator({
          maxSize: 1024 * 1024 * 5, // 5MB
          message: 'La imagen no debe pesar más de 5MB',
        }),
        new FileTypeValidator({
          fileType: 'image/jpeg|image/png'
        }),
      ],
      fileIsRequired: false,
    }),
  );
}
