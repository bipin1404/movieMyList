import { getConnectionToken } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

/**
 * MongooseConnectionProvider
 *
 * This provider does NOT create a new connection. Instead it injects the connection that
 * MongooseModule.forRoot(...) already created (via getConnectionToken()) and re-exports it
 * under the token 'MONGO_CONNECTION'. This avoids duplicate connections and resolves the
 * Nest dependency resolution error.
 */
export const MongooseConnectionProvider = {
  provide: 'MONGO_CONNECTION',
  useFactory: (connection: Connection) => {
    // simply return the already-established connection
    return connection;
  },
  inject: [getConnectionToken()], // inject Nest's mongoose connection token
};
