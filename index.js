

import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import * as dotenv from 'dotenv';

dotenv.config();
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';


import { Pinecone } from '@pinecone-database/pinecone';

import { PineconeStore } from '@langchain/pinecone';
async function indexDocument(){

    //pdf loading
  const PDF_PATH = './dsa.pdf';
const pdfLoader = new PDFLoader(PDF_PATH);
const rawDocs = await pdfLoader.load();

//chunking

const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });
const chunkedDocs = await textSplitter.splitDocuments(rawDocs);
console.log("chunking completed")


//console.log(rawDocs.length)

// create vector embedding model
const embeddings = new GoogleGenerativeAIEmbeddings({
    apiKey: process.env.GEMINI_API_KEY,
    model: 'text-embedding-004',

   // model:"llama-text-embed-v2",
     
  });

  console.log("emobedded congigure")
// database configure

// init pincoin



const pinecone = new Pinecone();
const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME);
 console.log("pinecone configure")

//langchain(chunk,emedding model, vector database)





await PineconeStore.fromDocuments(chunkedDocs, embeddings, {
    pineconeIndex,
    maxConcurrency: 5,
  });
console.log("data store successfully")
}

indexDocument();