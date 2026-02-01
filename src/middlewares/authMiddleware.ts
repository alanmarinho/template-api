import jwt from 'jsonwebtoken';
import { decrypt } from '@utils/auth/encryptAndDecrypt';
import { ValidateJWT } from '@utils/auth/validateJWT';
import { ErrorReturn } from '@utils/returns/errorReturn';
import { IJwtPayload } from '@utils/interfaces/interfaces';
import { UserRole } from '@utils/enuns';
import { Request, NextFunction, Response } from 'express';

import logger from '@utils/logger';
import { User } from '@src/generated/prisma';
import prisma from '@tools/prisma';
import { RemoveSession } from '@utils/auth/removeSession';

export type Operation = 'GET' | 'POST' | 'DELETE' | 'PUT' | 'PATCH';

const permissions: { [key: string]: { [key: string]: Operation[] } } = {
  ADMIN: {
    '*': ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  },
  USER: {
    '/auth/login': ['POST'],
    '/auth/register': ['POST'],
    '/auth/logout': ['POST'],
  },
};

async function validatePermitions({ req, user_data }: { req: Request; user_data: User | null }): Promise<boolean> {
  if (!user_data) {
    return false;
  }

  const roleName = user_data.role;
  const url = req.baseUrl + req.path;
  const method = req.method as Operation;

  if (roleName === UserRole.ADMIN) {
    return permissions[roleName]?.['*']?.includes(method) || false;
  }

  const rolePermissions = permissions[roleName] || {};

  if (rolePermissions[url]?.includes(method)) {
    return true;
  }

  for (const pattern of Object.keys(rolePermissions)) {
    if (pattern.endsWith('/*')) {
      const basePath = pattern.slice(0, -1);
      if (url.startsWith(basePath)) {
        return rolePermissions[pattern]?.includes(method) || false;
      }
    }
  }

  return false;
}

class AuthMiddleware {
  private APP_KEY = process.env.APP_KEY as string;

  async handle(req: Request, res: Response, next: NextFunction) {
    try {
      let token = req.cookies['session_token'];

      if (!token) {
        return ErrorReturn({
          res: res,
          msg: 'Token nao encontrado.',
          status: 401,
          actions: { relogin: true },
        });
      }

      token = decrypt({ data: token, key: this.APP_KEY });

      const tokenPayload = jwt.decode(token) as IJwtPayload;

      const userSession = await prisma.session.findFirst({
        where: {
          session_id: tokenPayload.session_id,
          user_id: tokenPayload.user_id,
        },
      });

      const user_data = await prisma.user.findUnique({
        where: {
          user_id: tokenPayload.user_id,
        },
      });
      if (!userSession || !user_data) {
        return ErrorReturn({
          res: res,
          status: 401,
          msg: 'Nao autenticado.',
          actions: { relogin: true },
        });
      }

      const decriptedJwtKey = decrypt({
        data: userSession.token_key,
        key: this.APP_KEY as string,
      });

      const [payload, status] = await ValidateJWT({ jwt: token, key: decriptedJwtKey });

      const jwtPayload = payload as IJwtPayload;

      if (jwtPayload.role != user_data.role) {
        return ErrorReturn({ msg: 'Nao autorizado.', res: res, status: 401, actions: { relogin: true } });
      }

      switch (status) {
        case 'Valid':
          const validPermissions = await validatePermitions({ req: req, user_data });
          if (validPermissions) {
            req.authPayload = jwtPayload;
            next();
          } else {
            logger.debug('Rota nao autorizada');
            return res.status(404).send({
              message: `Cannot ${req.method}:${req.url}`,
            });
          }
          break;
        case 'Expired':
          await RemoveSession({ session_id: tokenPayload.session_id });
          res.clearCookie('session_token');
          return ErrorReturn({
            res: res,
            msg: 'Token expirado.',
            status: 401,
            actions: { remove_token: true },
          });

        case 'Invalid':
          await RemoveSession({ session_id: tokenPayload.session_id });
          res.clearCookie('session_token');
          return ErrorReturn({
            res: res,
            msg: 'Token inválido.',
            status: 401,
            actions: { remove_token: true },
          });

        default:
          await RemoveSession({ session_id: tokenPayload.session_id });
          res.clearCookie('session_token');
          return ErrorReturn({
            res: res,
            msg: 'Erro na validaçao do token.',
            status: 500,
            actions: { remove_token: true },
          });
      }
    } catch (err) {
      logger.error(err);
      return ErrorReturn({
        res: res,
        msg: 'Erro interno do servidor.',
        status: 500,
      });
    }
  }
}
const authMiddleware = new AuthMiddleware();

export default function (req: Request, res: Response, next: NextFunction) {
  return authMiddleware.handle(req, res, next);
}