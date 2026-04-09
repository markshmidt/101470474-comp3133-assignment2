import { Injectable, inject } from '@angular/core';
import { Apollo } from 'apollo-angular';
import { gql } from '@apollo/client/core';
import { catchError, map, Observable, throwError } from 'rxjs';

const LOGIN_MUTATION = gql`
  mutation Login($username: String!, $password: String!) {
    login(username: $username, password: $password) {
      token
      user {
        _id
        username
        email
      }
    }
  }
`;

const SIGNUP_MUTATION = gql`
  mutation Signup($username: String!, $email: String!, $password: String!) {
    signup(username: $username, email: $email, password: $password) {
      _id
      username
      email
    }
  }
`;

function toMessage(err: unknown): string {
  const e = err as {
    graphQLErrors?: { message?: string }[];
    message?: string;
  };
  return e?.graphQLErrors?.[0]?.message || e?.message || 'Request failed';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apollo = inject(Apollo);
  private readonly tokenKey = 'auth_token';

  signup(username: string, email: string, password: string): Observable<unknown> {
    return this.apollo
      .mutate({
        mutation: SIGNUP_MUTATION,
        variables: { username, email, password }
      })
      .pipe(catchError((err) => throwError(() => new Error(toMessage(err)))));
  }

  login(username: string, password: string): Observable<unknown> {
    return this.apollo
      .mutate({
        mutation: LOGIN_MUTATION,
        variables: { username, password }
      })
      .pipe(
        map((result) => {
          const data = result.data as { login?: { token?: string } } | null | undefined;
          const token = data?.login?.token;
          if (token) {
            globalThis.localStorage?.setItem(this.tokenKey, token);
          }
          return result;
        }),
        catchError((err) => throwError(() => new Error(toMessage(err))))
      );
  }

  logout(): void {
    globalThis.localStorage?.removeItem(this.tokenKey);
  }

  getToken(): string | null {
    return globalThis.localStorage?.getItem(this.tokenKey) ?? null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
