import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

export const Roles = (...roles: string[]) =>
  (target: any, key: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata('roles', roles, descriptor.value);
    return descriptor;
  };

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const roles: string[] = Reflect.getMetadata('roles', ctx.getHandler()) || [];
    if (!roles.length) return true;
    const user = ctx.switchToHttp().getRequest().user;
    if (!roles.includes(user?.role)) throw new ForbiddenException('Insufficient permissions');
    return true;
  }
}
