import { Injectable, inject } from '@angular/core';
import { Apollo } from 'apollo-angular';
import { gql } from '@apollo/client/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { EmployeeRow } from '../models/employee-row';

const GET_EMPLOYEES = gql`
  query GetEmployees {
    getAllEmployees {
      __typename
      _id
      first_name
      last_name
      email
      gender
      designation
      salary
      department
      employee_photo
      date_of_joining
    }
  }
`;

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private apollo = inject(Apollo);

  /**
   * One-shot query (not watchQuery) so the UI always gets plain result objects from the network.
   */
  getEmployees(): Observable<EmployeeRow[]> {
    return this.apollo
      .query<{ getAllEmployees: EmployeeRow[] }>({
        query: GET_EMPLOYEES,
        fetchPolicy: 'network-only'
      })
      .pipe(
        map((result) => {
          const rows = result.data?.getAllEmployees ?? [];
          return JSON.parse(JSON.stringify(rows)) as EmployeeRow[];
        })
      );
  }

  getEmployeeById(id: string) {
    return this.apollo
      .query({
        query: gql`
          query GetEmployeeById($id: ID!) {
            searchEmployeeById(id: $id) {
              __typename
              _id
              first_name
              last_name
              email
              gender
              designation
              salary
              department
              employee_photo
              date_of_joining
            }
          }
        `,
        variables: { id },
        fetchPolicy: 'network-only'
      })
      .pipe(
        map((result) => {
          const emp = (result.data as { searchEmployeeById: Record<string, unknown> | null })
            ?.searchEmployeeById;
          return {
            ...result,
            data: result.data
              ? {
                  ...result.data,
                  searchEmployeeById: emp
                    ? (JSON.parse(JSON.stringify(emp)) as typeof emp)
                    : emp
                }
              : result.data
          };
        })
      );
  }

  addEmployee(employee: Record<string, unknown>) {
    return this.apollo.mutate({
      mutation: gql`
        mutation AddEmployee(
          $first_name: String!
          $last_name: String!
          $email: String!
          $gender: String!
          $designation: String!
          $salary: Float!
          $department: String!
          $employee_photo: String!
          $date_of_joining: String!
        ) {
          addEmployee(
            first_name: $first_name
            last_name: $last_name
            email: $email
            gender: $gender
            designation: $designation
            salary: $salary
            department: $department
            employee_photo: $employee_photo
            date_of_joining: $date_of_joining
          ) {
            _id
            first_name
          }
        }
      `,
      variables: employee,
      refetchQueries: [{ query: GET_EMPLOYEES }]
    });
  }

  updateEmployee(id: string, employee: Record<string, unknown>) {
    return this.apollo.mutate({
      mutation: gql`
        mutation UpdateEmployee(
          $id: ID!
          $first_name: String!
          $last_name: String!
          $email: String!
          $gender: String!
          $designation: String!
          $salary: Float!
          $department: String!
          $employee_photo: String!
          $date_of_joining: String!
        ) {
          updateEmployee(
            id: $id
            first_name: $first_name
            last_name: $last_name
            email: $email
            gender: $gender
            designation: $designation
            salary: $salary
            department: $department
            employee_photo: $employee_photo
            date_of_joining: $date_of_joining
          ) {
            _id
            first_name
          }
        }
      `,
      variables: { id, ...employee },
      refetchQueries: [{ query: GET_EMPLOYEES }]
    });
  }

  deleteEmployee(id: string) {
    return this.apollo.mutate({
      mutation: gql`
        mutation DeleteEmployee($id: ID!) {
          deleteEmployee(id: $id)
        }
      `,
      variables: { id },
      refetchQueries: [{ query: GET_EMPLOYEES }]
    });
  }

  searchEmployees(department?: string, designation?: string) {
    return this.apollo.query({
      query: gql`
        query SearchEmployees($department: String, $designation: String) {
          searchEmployeeByDepartmentOrPosition(
            department: $department
            designation: $designation
          ) {
            __typename
            _id
            first_name
            last_name
            email
            gender
            designation
            salary
            department
            employee_photo
            date_of_joining
          }
        }
      `,
      variables: { department, designation },
      fetchPolicy: 'network-only'
    }).pipe(
      map((result) => ({
        ...result,
        data: result.data
          ? {
              ...result.data,
              searchEmployeeByDepartmentOrPosition: JSON.parse(
                JSON.stringify(
                  (result.data as { searchEmployeeByDepartmentOrPosition: Record<string, unknown>[] })
                    .searchEmployeeByDepartmentOrPosition ?? []
                )
              )
            }
          : result.data
      }))
    );
  }
}
