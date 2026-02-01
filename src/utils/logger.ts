import pino from 'pino'

const stage = (process.env.STAGE || process.env.NODE_ENV || '').toLowerCase()
const isProd = stage === 'prod' || stage === 'production'

const logger = pino({
  level: process.env.LOG_LEVEL || (isProd ? 'info' : 'debug'),
  ...(isProd
    ? {}
    : {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss dd-MM-yyyy',
            ignore: 'pid,hostname',
          },
        },
      }),
})

export default logger
