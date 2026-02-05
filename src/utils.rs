use hmac::{Hmac, Mac};
use sha2::Sha256;
use hex::FromHex;

type HmacSha256 = Hmac<Sha256>;

pub fn verify_signature(secret: &str, signature_header: &str, body: &[u8]) -> bool {
    if !signature_header.starts_with("sha256="){
        return false
    }
    let cleaned_header = signature_header.strip_prefix("sha256=").unwrap_or(signature_header);
    let decoded_bytes = match Vec::from_hex(cleaned_header){
        Ok(bytes)=> bytes,
        Err(_)=>return false,
    };
    let mut mac = HmacSha256::new_from_slice(secret.as_bytes()).expect("HMAC can take any key size");
    mac.update(body);
    mac.verify_slice(&decoded_bytes).is_ok()
    
}