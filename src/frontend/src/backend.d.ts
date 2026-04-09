import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Category = string;
export interface ProductInput {
    features: Array<string>;
    name: string;
    description: string;
    category: Category;
    rating: number;
    image: string;
    price: bigint;
}
export type Timestamp = bigint;
export interface WishlistEntry {
    productId: ProductId;
    addedAt: bigint;
    userPrincipal: Principal;
}
export type ProductResult = {
    __kind__: "ok";
    ok: Product;
} | {
    __kind__: "err";
    err: string;
};
export type ProductId = bigint;
export type UserResult = {
    __kind__: "ok";
    ok: UserProfile;
} | {
    __kind__: "err";
    err: string;
};
export interface UserProfile {
    principal: Principal;
    displayName: string;
    isAdmin: boolean;
    registeredAt: bigint;
}
export interface Product {
    id: ProductId;
    features: Array<string>;
    name: string;
    createdAt: Timestamp;
    description: string;
    category: Category;
    rating: number;
    image: string;
    price: bigint;
}
export interface backendInterface {
    addCategory(name: Category): Promise<void>;
    addProduct(input: ProductInput): Promise<ProductResult>;
    addToWishlist(productId: ProductId): Promise<void>;
    amIAdmin(): Promise<boolean>;
    deleteProduct(id: ProductId): Promise<boolean>;
    getMyProfile(): Promise<UserProfile | null>;
    getMyWishlist(): Promise<Array<WishlistEntry>>;
    getProduct(id: ProductId): Promise<Product | null>;
    getProductsByCategory(category: Category): Promise<Array<Product>>;
    getUserProfile(principal: Principal): Promise<UserProfile | null>;
    isInWishlist(productId: ProductId): Promise<boolean>;
    listAllUsers(): Promise<Array<UserProfile>>;
    listCategories(): Promise<Array<Category>>;
    listProducts(): Promise<Array<Product>>;
    registerUser(displayName: string): Promise<UserResult>;
    removeCategory(name: Category): Promise<void>;
    removeFromWishlist(productId: ProductId): Promise<void>;
    searchProducts(keyword: string): Promise<Array<Product>>;
    updateProduct(id: ProductId, input: ProductInput): Promise<ProductResult>;
}
