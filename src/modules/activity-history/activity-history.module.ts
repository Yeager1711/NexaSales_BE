import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderStatusHistory } from '../../entities/order-status-history.entity';
import { ActivityHistoryController } from './activity-history.controller';
import { ActivityHistoryService } from './activity-history.service';

@Module({
        imports: [TypeOrmModule.forFeature([OrderStatusHistory])],
        controllers: [ActivityHistoryController],
        providers: [ActivityHistoryService],
        exports: [ActivityHistoryService],
})
export class ActivityHistoryModule {}
