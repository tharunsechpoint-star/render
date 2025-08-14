export interface ConatinerType {
    id: number;
    name: string;
    state: string;
    stack: string;
    image: string;
    created: string;
    ipAddress: string;
    publishedPorts: string;
    ownership: string;
}

export interface ConatinerListRes{
    result:ConatinerType[]
}