export interface UserLoginType {
    user:User
}

export interface User{
    user:string
}

// Define the interfaces for the nested objects
interface Header {
  alg: string;
  typ: string;
  kid: string;
}

interface RealmAccess {
  roles: string[];
}

interface ResourceAccess {
  account: {
    roles: string[];
  };
}

interface Content {
  exp: number;
  iat: number;
  jti: string;
  iss: string;
  aud: string[];
  sub: string;
  typ: string;
  azp: string;
  session_state: string;
  acr: string;
  realm_access: RealmAccess;
  resource_access: ResourceAccess;
  scope: string;
  sid: string;
  email_verified: boolean;
  name: string;
  preferred_username: string;
  given_name: string;
}

interface Signature {
  type: string;
  data: number[];
}

// Define the main interface
export interface LoginCredentials {
  status: number;
  result: {
    token: string;
    clientId: string;
    header: Header;
    content: Content;
    signature: Signature;
    signed: string;
  };
  idleTimeout: string;
  data: {
    username: string;
    name: string;
  };
}
