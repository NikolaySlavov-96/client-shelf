import api from './_api';
import { type ISendFileRequest, type ISendFileResponse } from './FileService.interface';

const PREFIX = '/file';

export const sendFile = ({ deliverFile, src }: ISendFileRequest): Promise<ISendFileResponse> => {
    const inputData = new FormData();
    inputData.append('deliverFile', deliverFile);
    inputData.append('src', src);
    return api.post(`${PREFIX}/addImage`, { inputData, isImage: true });
};
