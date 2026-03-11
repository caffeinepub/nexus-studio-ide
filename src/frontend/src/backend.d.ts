import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Message {
    content: string;
    sender: string;
    timestamp: Time;
}
export type Time = bigint;
export interface Project {
    id: bigint;
    code: string;
    name: string;
    language: string;
    timestamp: Time;
}
export interface UserProfile {
    bio: string;
    name: string;
}
export interface backendInterface {
    addMessage(sender: string, content: string): Promise<void>;
    createProject(name: string, language: string, code: string): Promise<bigint>;
    deleteProject(id: bigint): Promise<void>;
    getAllProjects(): Promise<Array<Project>>;
    getChatHistory(): Promise<Array<Message>>;
    getProject(id: bigint): Promise<Project>;
    getUserProfile(): Promise<UserProfile>;
    updateProject(id: bigint, name: string, language: string, code: string): Promise<void>;
    updateUserProfile(name: string, bio: string): Promise<void>;
}
