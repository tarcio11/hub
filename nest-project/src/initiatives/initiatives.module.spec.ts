import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InitiativesModule } from './initiatives.module';

describe('InitiativesModule', () => {
  it('should compile successfully', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: 'localhost',
          port: 5432,
          username: 'integra_hub',
          password: 'integra_hub',
          database: 'integra_hub',
          autoLoadEntities: true,
          synchronize: false,
          manualInitialization: true,
        }),
        InitiativesModule,
      ],
    }).compile();

    expect(moduleRef).toBeDefined();
    await moduleRef.close();
  });
});
