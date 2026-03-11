import { createParamDecorator, ExecutionContext, BadRequestException } from '@nestjs/common';

export const ParsedBody = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const body = request.body;

    // If the body has a 'data' field that is a string, parse it.
    // This is a common pattern when sending DTOs along with files in FormData.
    if (body && body.data && typeof body.data === 'string') {
      try {
        return JSON.parse(body.data);
      } catch (error) {
        throw new BadRequestException('Invalid JSON format in \'data\' field.');
      }
    }

    // Otherwise, return the body as is.
    // NestJS will have already parsed it for application/json.
    // For multipart/form-data without a 'data' field, the ValidationPipe will handle individual fields.
    return body;
  },
);
