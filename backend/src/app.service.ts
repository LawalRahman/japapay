/**
 * @fileoverview AppService serves simple hello world messages to confirm api online status.
 */
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}
