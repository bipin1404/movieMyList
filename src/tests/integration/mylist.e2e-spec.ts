import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../app.module';

describe('MyList E2E', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });
  afterAll(async () => await app.close());

  it('add, list, remove flow', async () => {
    const userId = 'test-user-1';
    const agent = request(app.getHttpServer());

    const add = await agent
      .post('/api/v1/mylist')
      .set('x-user-id', userId)
      .send({ contentId: 'movie-1', contentType: 'movie', title: 'Movie 1' })
      .expect(201);
    expect(add.body.status).toBe('ok');

    const list = await agent.get('/api/v1/mylist?page=1&limit=10').set('x-user-id', userId).expect(200);
    expect(list.body.total).toBeGreaterThanOrEqual(1);

    await agent.delete('/api/v1/mylist/movie-1').set('x-user-id', userId).expect(200);
  });
});
