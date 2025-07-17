export interface dnsSafeSearchDetails {
    name:string,
    file:File | null,
    ipv4:string,
    ipv6:string,
}
export interface dnsEditSafeSearchDetails {
    name:string,
    file:string | File,
    ipv4:string,
    ipv6:string,
}

export interface dnsViewDetails {
    id:number;
    name:string;
    ipv4:string | null;
    ipv6:string | null;
    fileName:string;
    fileCount:number;
    fileSize:number;
    updatedAt:string;
}
