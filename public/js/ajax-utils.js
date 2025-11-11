/**
 * AJAX Utility Functions
 * Provides common AJAX operations for the entire application
 */

// Check if request is AJAX
function isAjaxRequest(req) {
    return req.xhr || 
           (req.headers && req.headers['x-requested-with'] === 'XMLHttpRequest') ||
           (req.headers && req.headers.accept && req.headers.accept.includes('application/json'));
}

// Standard AJAX GET request
async function ajaxGet(url, options = {}) {
    const defaultOptions = {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
        }
    };
    
    const config = { ...defaultOptions, ...options };
    if (options.headers) {
        config.headers = { ...defaultOptions.headers, ...options.headers };
    }
    
    try {
        const response = await fetch(url, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Request failed');
        }
        
        return { success: true, data };
    } catch (error) {
        console.error('AJAX GET Error:', error);
        return { success: false, error: error.message };
    }
}

// Standard AJAX POST request
async function ajaxPost(url, data, options = {}) {
    const defaultOptions = {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'Content-Type': 'application/json'
        }
    };
    
    const config = { ...defaultOptions, ...options };
    if (options.headers) {
        config.headers = { ...defaultOptions.headers, ...options.headers };
    }
    
    // If data is FormData, don't set Content-Type (browser will set it with boundary)
    if (data instanceof FormData) {
        delete config.headers['Content-Type'];
        config.body = data;
    } else {
        config.body = JSON.stringify(data);
    }
    
    try {
        const response = await fetch(url, config);
        const responseData = await response.json();
        
        if (!response.ok) {
            throw new Error(responseData.message || 'Request failed');
        }
        
        return { success: true, data: responseData };
    } catch (error) {
        console.error('AJAX POST Error:', error);
        return { success: false, error: error.message };
    }
}

// Standard AJAX DELETE request
async function ajaxDelete(url, options = {}) {
    const defaultOptions = {
        method: 'DELETE',
        headers: {
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
        }
    };
    
    const config = { ...defaultOptions, ...options };
    if (options.headers) {
        config.headers = { ...defaultOptions.headers, ...options.headers };
    }
    
    try {
        const response = await fetch(url, config);
        const responseData = await response.json();
        
        if (!response.ok) {
            throw new Error(responseData.message || 'Request failed');
        }
        
        return { success: true, data: responseData };
    } catch (error) {
        console.error('AJAX DELETE Error:', error);
        return { success: false, error: error.message };
    }
}

// Form submission handler
function handleFormSubmit(formSelector, options = {}) {
    const form = typeof formSelector === 'string' 
        ? document.querySelector(formSelector) 
        : formSelector;
    
    if (!form) {
        console.error('Form not found:', formSelector);
        return;
    }
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitBtn = form.querySelector('button[type="submit"]') || form.querySelector('input[type="submit"]');
        const originalText = submitBtn ? submitBtn.textContent || submitBtn.value : '';
        
        // Disable submit button
        if (submitBtn) {
            submitBtn.disabled = true;
            if (submitBtn.textContent !== undefined) {
                submitBtn.textContent = options.loadingText || 'Processing...';
            } else {
                submitBtn.value = options.loadingText || 'Processing...';
            }
        }
        
        try {
            const formData = new FormData(form);
            const url = form.action || options.url;
            const method = form.method || options.method || 'POST';
            
            let result;
            if (method.toUpperCase() === 'POST') {
                result = await ajaxPost(url, formData, {
                    headers: options.headers
                });
            } else {
                result = await ajaxGet(url);
            }
            
            if (result.success) {
                if (options.onSuccess) {
                    options.onSuccess(result.data);
                } else {
                    // Default success handling
                    if (options.showSuccessMessage !== false) {
                        showMessage(result.data.message || 'Operation successful', 'success');
                    }
                    if (options.redirect) {
                        setTimeout(() => {
                            window.location.href = options.redirect;
                        }, options.redirectDelay || 1000);
                    } else if (options.reload !== false) {
                        setTimeout(() => {
                            window.location.reload();
                        }, options.reloadDelay || 1000);
                    }
                }
            } else {
                if (options.onError) {
                    options.onError(result.error);
                } else {
                    showMessage(result.error || 'Operation failed', 'error');
                }
            }
        } catch (error) {
            console.error('Form submission error:', error);
            if (options.onError) {
                options.onError(error.message);
            } else {
                showMessage('An error occurred. Please try again.', 'error');
            }
        } finally {
            // Re-enable submit button
            if (submitBtn) {
                submitBtn.disabled = false;
                if (submitBtn.textContent !== undefined) {
                    submitBtn.textContent = originalText;
                } else {
                    submitBtn.value = originalText;
                }
            }
        }
    });
}

// Link click handler (for actions that should use AJAX)
function handleAjaxLink(linkSelector, options = {}) {
    const links = typeof linkSelector === 'string' 
        ? document.querySelectorAll(linkSelector) 
        : [linkSelector];
    
    links.forEach(link => {
        link.addEventListener('click', async (e) => {
            e.preventDefault();
            
            const url = link.href || options.url;
            const method = options.method || 'GET';
            
            // Show confirmation if needed
            if (options.confirm) {
                const confirmed = await showConfirm(options.confirm);
                if (!confirmed) return;
            }
            
            try {
                let result;
                if (method.toUpperCase() === 'POST') {
                    result = await ajaxPost(url);
                } else if (method.toUpperCase() === 'DELETE') {
                    result = await ajaxDelete(url);
                } else {
                    result = await ajaxGet(url);
                }
                
                if (result.success) {
                    if (options.onSuccess) {
                        options.onSuccess(result.data);
                    } else {
                        if (options.showSuccessMessage !== false) {
                            showMessage(result.data.message || 'Operation successful', 'success');
                        }
                        if (options.redirect) {
                            setTimeout(() => {
                                window.location.href = options.redirect;
                            }, options.redirectDelay || 1000);
                        } else if (options.reload !== false) {
                            setTimeout(() => {
                                window.location.reload();
                            }, options.reloadDelay || 1000);
                        }
                    }
                } else {
                    if (options.onError) {
                        options.onError(result.error);
                    } else {
                        showMessage(result.error || 'Operation failed', 'error');
                    }
                }
            } catch (error) {
                console.error('AJAX link error:', error);
                if (options.onError) {
                    options.onError(error.message);
                } else {
                    showMessage('An error occurred. Please try again.', 'error');
                }
            }
        });
    });
}

// Show message (using SweetAlert2 if available, otherwise alert)
function showMessage(message, type = 'info') {
    if (typeof Swal !== 'undefined') {
        Swal.fire({
            icon: type === 'success' ? 'success' : type === 'error' ? 'error' : 'info',
            title: message,
            showConfirmButton: false,
            timer: 2000
        });
    } else {
        alert(message);
    }
}

// Show confirmation dialog
function showConfirm(message) {
    return new Promise((resolve) => {
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: 'Are you sure?',
                text: message || 'You won\'t be able to revert this!',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Yes, proceed!'
            }).then((result) => {
                resolve(result.isConfirmed);
            });
        } else {
            resolve(confirm(message || 'Are you sure?'));
        }
    });
}

// Update DOM element with response data
function updateDOM(selector, data, template) {
    const element = typeof selector === 'string' 
        ? document.querySelector(selector) 
        : selector;
    
    if (!element) {
        console.error('Element not found:', selector);
        return;
    }
    
    if (template) {
        element.innerHTML = template(data);
    } else {
        element.textContent = data;
    }
}

// Export for use in Node.js backend (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { isAjaxRequest };
}

