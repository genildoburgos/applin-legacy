/* eslint-disable */
import { Injectable, InternalServerErrorException, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
    DeleteObjectCommand,
    GetObjectCommand,
    CopyObjectCommand,
    PutObjectCommand,
    S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v4 as uuidv4 } from "uuid";

@Injectable()
export class S3Service{
    private readonly s3Client: S3Client;
    private readonly bucketName: string | undefined;
    private readonly region: string;
    private readonly logger = new Logger(S3Service.name);

    constructor(private readonly configService: ConfigService) {
        this.region = this.configService.getOrThrow<string>('AWS_REGION');
        this.bucketName = this.configService.getOrThrow<string>('PROVIDER_BUCKET');
        
        const accessKeyId = this.configService.getOrThrow<string>('PROVIDER_ACCESS_KEY_ID');
        const secretAccessKey = this.configService.getOrThrow<string>('PROVIDER_SECRET_ACCESS_KEY');

        this.s3Client = new S3Client({
            region: this.region,
            credentials: {
            accessKeyId: accessKeyId,
            secretAccessKey: secretAccessKey,
            sessionToken: this.configService.getOrThrow<string>('AWS_SESSION_TOKEN'),
            },
        });
    }

    async uploadFile(file: Express.Multer.File, pathPrefix: string): Promise<{ url: string, key: string }> {
        const fileExtension = file.originalname.split('.').pop();
        const key = `${pathPrefix}/${uuidv4()}.${fileExtension}`;

        const command = new PutObjectCommand({
            Bucket: this.bucketName,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
        })

        try{
            await this.s3Client.send(command);
            //contruir a URL do arquivo
            const fileUrl = `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`;
            return { url: fileUrl, key };
        } catch (error){
            this.logger.error('Error uploading file to S3');
            throw new InternalServerErrorException('Error uploading file');
        }
    }

    async uploadFileWithKey(file: Express.Multer.File, key: string): Promise<{ url: string, key: string }> {
        const command = new PutObjectCommand({
            Bucket: this.bucketName,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
        });

        try {
            await this.s3Client.send(command);
            const fileUrl = `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`;
            return { url: fileUrl, key };
        } catch (error) {
            this.logger.error(JSON.stringify({
                event: 'S3_UPLOAD_FAILED',
                bucket: this.bucketName,
                region: this.region,
                key,
                error: error instanceof Error
                    ? { name: error.name, message: error.message, stack: error.stack }
                    : { message: String(error) },
            }));
            throw new InternalServerErrorException('Error uploading file');
        }
    }

    async uploadBufferWithKey(
        buffer: Buffer,
        key: string,
        contentType: string,
    ): Promise<{ url: string, key: string }> {
        const command = new PutObjectCommand({
            Bucket: this.bucketName,
            Key: key,
            Body: buffer,
            ContentType: contentType,
        });

        try {
            await this.s3Client.send(command);
            const fileUrl = `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`;
            return { url: fileUrl, key };
        } catch (error) {
            this.logger.error(JSON.stringify({
                event: 'S3_UPLOAD_FAILED',
                bucket: this.bucketName,
                region: this.region,
                key,
                contentType,
                bytes: buffer.byteLength,
                error: error instanceof Error
                    ? { name: error.name, message: error.message, stack: error.stack }
                    : { message: String(error) },
            }));
            throw new InternalServerErrorException('Error uploading file');
        }
    }

    async getPresignedDownloadUrl(
        key: string,
        expiresInSeconds: number = 900,
        disposition: 'inline' | 'attachment' = 'attachment',
    ): Promise<string> {
        const safeExpires = Math.min(Math.max(expiresInSeconds, 60), 604800);
        
        // Extrair nome do arquivo da chave se possível, caso contrário usar padrão
        const filename = key.split('/').pop() || 'curriculo.pdf';

        const command = new GetObjectCommand({
            Bucket: this.bucketName,
            Key: key,
            ResponseContentDisposition: `${disposition}; filename="${filename}"`,
        });

        try {
            return await getSignedUrl(this.s3Client, command, { expiresIn: safeExpires });
        } catch (error) {
            this.logger.error('Error generating presigned url');
            throw new InternalServerErrorException('Error generating file access URL');
        }
    }

    async getObjectBuffer(key: string): Promise<Buffer> {
        try {
            const result = await this.s3Client.send(new GetObjectCommand({
                Bucket: this.bucketName,
                Key: key,
            }));
            if (!result.Body) throw new Error('S3 object has no body');
            return Buffer.from(await result.Body.transformToByteArray());
        } catch (error) {
            this.logger.error(JSON.stringify({
                event: 'S3_DOWNLOAD_FAILED', key,
                error: error instanceof Error ? error.message : String(error),
            }));
            throw new InternalServerErrorException('Error downloading file');
        }
    }

    async copyObject(sourceKey: string, destinationKey: string): Promise<void> {
        try {
            await this.s3Client.send(new CopyObjectCommand({
                Bucket: this.bucketName,
                CopySource: `${this.bucketName}/${sourceKey}`,
                Key: destinationKey,
            }));
        } catch (error) {
            this.logger.error(JSON.stringify({
                event: 'S3_COPY_FAILED', sourceKey, destinationKey,
                error: error instanceof Error ? error.message : String(error),
            }));
            throw new InternalServerErrorException('Error copying file');
        }
    }

    /** Stable URL for purchased materials delivered by email. */
    getPermanentDownloadUrl(key: string): string {
        const encodedKey = key.split('/').map((segment) => encodeURIComponent(segment)).join('/');
        return `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${encodedKey}`;
    }

    async deleteFile(key: string): Promise<void> {
        const command = new DeleteObjectCommand({
            Bucket: this.bucketName,
            Key: key,
        });

        try {
            await this.s3Client.send(command);
        } catch (error) {
            this.logger.error('Error deleting file from S3');
            throw new InternalServerErrorException('Error deleting file');
        }
    }

}
