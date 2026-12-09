export interface List<T> extends Iterable<T> {
  readonly __list: unique symbol;
}
export interface Tree<M = unknown> {
  readonly kind: number;
  readonly __message?: M;
}
export interface Attribute<M = unknown> {
  readonly kind: number;
  readonly name: string;
  readonly __message?: M;
}
export interface Opaque<Name extends string, Args extends unknown[] = []> {
  readonly __opaque: Name;
  readonly __args: Args;
}
export interface Some<T> {
  readonly 0: T;
  readonly __option: "some";
}
export interface None {
  readonly __option: "none";
}
export type Option<T> = Some<T> | None;
export const Some: { new <T>(value: T): Some<T> };
export const None: { new (): None };
export const none: None;
export interface Ok<T> {
  readonly 0: T;
  isOk(): true;
}
export interface Error<E> {
  readonly 0: E;
  isOk(): false;
}
export type Result<T, E> = Ok<T> | Error<E>;
export const Ok: { new <T>(value: T): Ok<T> };
export const Error: { new <E>(value: E): Error<E> };
export const Lt: { new (): Opaque<"gleam/order.Order"> };
export const Eq: { new (): Opaque<"gleam/order.Order"> };
export const Gt: { new (): Opaque<"gleam/order.Order"> };
export function list<T>(values: Iterable<T>): List<T>;
export function text<M = unknown>(value: string): Tree<M>;
export function node<M = unknown>(
  tag: string,
  attrs?: Record<string, unknown>,
  children?: Iterable<Tree<M>>,
): Tree<M>;
export function properties<M = unknown>(
  values: Record<string, unknown>,
): List<Attribute<M>>;
