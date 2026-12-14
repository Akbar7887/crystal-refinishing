// Kept apart from src/firebase.ts so the main bundle can use it without loading Firebase.
export const AUTHORIZED_ADMIN_EMAIL = 'akbarsoftdev@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}
