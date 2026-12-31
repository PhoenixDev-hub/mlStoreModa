import { Test, TestingModule } from '@nestjs/testing';
import { DATABASE } from '../database/database.module.js';
import { HealthController } from './health.controller.js';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: DATABASE,
          useValue: {
            orm: { public: { StoreSettings: { select: () => ({ first: async () => ({ id: 1 }) }) } } },
          },
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
