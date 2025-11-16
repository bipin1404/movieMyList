import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as dotenv from 'dotenv';

// Swagger imports
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // Swagger / OpenAPI setup
  const config = new DocumentBuilder()
    .setTitle('MyList Service API')
    .setDescription('API for My List feature (add, remove, list items)')
    .setVersion('1.0')
    .addTag('mylist')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document); // Accessible at /api/docs

  await app.listen(process.env.PORT || 8000);
  console.log('Listening on port', process.env.PORT || 8000);
  console.log(`Swagger docs available at http://localhost:${process.env.PORT || 8000}/api/docs`);
}
bootstrap();
