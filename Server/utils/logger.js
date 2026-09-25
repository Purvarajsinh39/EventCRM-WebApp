export const logger = {
    _formatMessage(level, moduleName, operation, message, context = {}) {
        const timestamp = new Date().toISOString();
        let contextStr = '';
        if (Object.keys(context).length > 0) {
            const redactedContext = this._redact(context);
            // Convert to string, format like key=value if it's simple, or JSON for nested
            contextStr = ' ' + Object.entries(redactedContext).map(([k, v]) => {
                if (typeof v === 'object') return `${k}=${JSON.stringify(v)}`;
                return `${k}=${v}`;
            }).join(' ');
        }
        
        return `${timestamp} [${moduleName.toUpperCase()}][${operation.toUpperCase()}][${level.toUpperCase()}] ${message}${contextStr}`;
    },
    
    _redact(data) {
        if (!data || typeof data !== 'object') return data;
        
        // Handle array
        if (Array.isArray(data)) {
            return data.map(item => this._redact(item));
        }
        
        const redacted = { ...data };
        const sensitiveKeys = ['password', 'otp', 'token', 'authorization', 'secret', 'hash'];
        
        for (const key in redacted) {
            if (sensitiveKeys.some(sk => key.toLowerCase().includes(sk))) {
                redacted[key] = '[REDACTED]';
            } else if (typeof redacted[key] === 'object' && redacted[key] !== null) {
                redacted[key] = this._redact(redacted[key]);
            }
        }
        return redacted;
    },

    info(message, { module: moduleName = 'APP', operation = 'SYS', ...context } = {}) {
        console.log(this._formatMessage('info', moduleName, operation, message, context));
    },
    warn(message, { module: moduleName = 'APP', operation = 'SYS', ...context } = {}) {
        console.warn(this._formatMessage('warn', moduleName, operation, message, context));
    },
    error(message, { module: moduleName = 'APP', operation = 'SYS', ...context } = {}) {
        console.error(this._formatMessage('error', moduleName, operation, message, context));
    },
    debug(message, { module: moduleName = 'APP', operation = 'SYS', ...context } = {}) {
        console.debug(this._formatMessage('debug', moduleName, operation, message, context));
    }
};
