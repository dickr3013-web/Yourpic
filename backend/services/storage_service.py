from typing import Optional
import os
import boto3
from botocore.exceptions import NoCredentialsError

class S3Service:
    @staticmethod
    def get_presigned_url(file_name: str, bucket_name: Optional[str] = None):
        bucket_name = bucket_name or os.getenv("S3_BUCKET_NAME")
        s3_client = boto3.client('s3')
        try:
            response = s3_client.generate_presigned_post(
                bucket_name,
                file_name,
                ExpiresIn=3600
            )
        except NoCredentialsError:
            return None
        return response

    @staticmethod
    def upload_file(file_content, file_name: str, bucket_name: Optional[str] = None):
        bucket_name = bucket_name or os.getenv("S3_BUCKET_NAME")
        s3_client = boto3.client('s3')
        try:
            s3_client.put_object(Body=file_content, Bucket=bucket_name, Key=file_name)
            return f"https://{bucket_name}.s3.amazonaws.com/{file_name}"
        except NoCredentialsError:
            # Fallback to local if no S3 configured/credentials missing
            UPLOAD_DIR = "uploads"
            if not os.path.exists(UPLOAD_DIR):
                os.makedirs(UPLOAD_DIR)
            file_path = os.path.join(UPLOAD_DIR, file_name)
            with open(file_path, "wb") as f:
                f.write(file_content)
            return file_path
