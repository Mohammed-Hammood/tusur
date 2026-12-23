import { VisitorTypes } from "./visitor"

export interface ToolTypes {
    id: number,
    title: string
    appName: string
    path: string
    image: string
    keywords?: string[]
    public: boolean
    category: string,
    tags: string[]
}

 interface CharactersTypes {
    character: string;
    index: number;
    class:string;
    wordIndex: number;
}

interface TypingTestTextTypes {
    id: number;
    text: string;
    timestamp: string;
    update: string;
    language: string;
    category: string;
    level: number;
}

interface AnatilicsTypes {
    textIndex:number;
    correctCharacters:number;
    incorrectCharacters:number;
    currentWord:number;
    textId:number;
}
