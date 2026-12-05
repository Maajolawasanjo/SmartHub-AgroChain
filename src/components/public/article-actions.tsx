"use client";
import {useState} from "react";
export function ArticleActions(){const [message,setMessage]=useState("");return <><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(window.location.href);setMessage("Link copied");}catch{setMessage("Copy the address from your browser.");}}}>Copy link</button><button type="button" onClick={()=>window.print()}>Print article</button><span role="status">{message}</span></>;}
