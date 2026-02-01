import { Request, Response } from 'express';
import { DateTime } from 'luxon';
import jwt from 'jsonwebtoken';

import { ErrorReturn } from '@returns/errorReturn';
import { SuccessReturn } from '@returns/sucessReturn';
import prisma from '@tools/prisma';
import { registerSchema,loginSchema } from '@validations/auth';

import { hashPassword, verifyPassword } from '@utils/auth/hashPassword';
import { keyGenerator } from '@utils/auth/authKeyGenerator';
import { encrypt } from '@utils/auth/encryptAndDecrypt';
import { RemoveSession } from '@utils/auth/removeSession';
import logger from '@src/utils/logger';

class AuthController {
  private token_expiration_seconds = 604800;
  private APP_KEY = process.env.APP_KEY as string;

  login = async (req: Request, res: Response) => {
    try {
      const data = loginSchema.parse(req.body);

      const user_data = await prisma.user.findFirst({ where: { username: data.username } });

      if (!user_data) {
        return ErrorReturn({
          msg: 'Usuário não encontrado.',
          fields: [{ field: 'username', message: 'Usuário não encontrado.' }],
          res: res,
          status: 404,
        });
      }
      if (!verifyPassword(data.password, user_data.password)) {
        return ErrorReturn({
          msg: 'Senha incorreta',
          res: res,
          status: 400,
          fields: [{ field: 'password', message: 'Senha incorreta.' }],
        });
      }
      const JwtKey = keyGenerator();
      const encriptJwtKey = encrypt({ data: JwtKey, key: this.APP_KEY });
      const expiresAt = DateTime.now().plus({ seconds: this.token_expiration_seconds }).toJSDate();
      const sessionData = {
        user_id: user_data.user_id,
        token_key: encriptJwtKey,
        expire_at: expiresAt,
      };
      try {
        const newSession = await prisma.session.create({ data: sessionData });

        const sessionJWT = jwt.sign(
          {
            user_id: user_data.user_id,
            session_id: newSession.session_id,
            username: user_data.username,
            role: user_data.role,
          },
          JwtKey,
          {
            expiresIn: this.token_expiration_seconds,
          },
        );

        const secure_token = encrypt({ data: sessionJWT, key: this.APP_KEY });

        if (secure_token) {
          res.cookie('session_token', secure_token, {
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            maxAge: this.token_expiration_seconds * 1000,
          });
          return SuccessReturn({
            msg: 'Logado com sucesso',
            status: 200,
            res: res,
          });
        }
      } catch (err) {
        return ErrorReturn({ msg: 'Ocorreu um esse ao inciar a sessão.', res: res, status: 500 });
      }
      return SuccessReturn({ msg: 'Success', res: res, status: 200, data: data });
    } catch (err) {
      console.log(err);
      return ErrorReturn({ msg: 'Erro no Login', res: res, status: 500, error: err });
    }
  };

  register = async (req: Request, res: Response) => {
    try {
      const data = registerSchema.parse(req.body);

      const existentUser = await prisma.user.findFirst({
        where: {
          OR: [{ username: data.username }],
        },
      });

      if (existentUser) {
          return ErrorReturn({
            msg: 'Username já está em uso',
            res: res,
            status: 409,
            fields: [{ field: 'username', message: 'username já está em uso' }],
          });
      }

      let register_data = {
        username: data.username,
        password: hashPassword(data.password),
      };

      await prisma.user.create({ data: register_data });

      return SuccessReturn({ msg: 'Usuário criado com sucesso.', res: res, status: 201 });
    } catch (err) {
      return ErrorReturn({
        res: res,
        status: 500,
        msg: 'Erro interno do servidor.',
        error: err,
      });
    }
  };

  logout = async (req: Request, res: Response) => {
    try {
      const success = await RemoveSession({ session_id: req.authPayload.session_id });
      if (success) {
        res.clearCookie('session_token');
        return SuccessReturn({ msg: 'Deslogado com sucesso.', res: res, status: 200 });
      } else {
        return ErrorReturn({ msg: 'Ocorreu um erro aou deslogar', res: res, status: 500 });
      }
    } catch (err) {
      return ErrorReturn({ msg: 'Erro no Logout', res: res, status: 500, error: err });
    }
  };

  teste = async (req: Request, res: Response) => {
    try {
        logger.info('=============== ROTA DE TESTE ===============');
      return SuccessReturn({ msg: 'Success no Login', res: res, status: 200 });
    } catch (err) {
      return ErrorReturn({ msg: 'Erro no Login', res: res, status: 500, error: err });
    }
  };
}

export default new AuthController();