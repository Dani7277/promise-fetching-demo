// Part 2: Data Fetching Functions

// Task A: Fetch User Profile
function fetchUserProfile(userId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = {
                id: userId,
                name: 'John Doe',
                email: 'john.doe@example.com',
                username: 'johndoe'
            };
            resolve(user);
        }, 1000);
    });
}

// Task B: Fetch User Posts
function fetchUserPosts(userId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const posts = [
                { 
                    postId: 1, 
                    userId: userId, 
                    title: 'My First Post', 
                    content: 'This is the content of my first post.' 
                },
                { 
                    postId: 2, 
                    userId: userId, 
                    title: 'Learning JavaScript', 
                    content: 'Promises and async/await are powerful features!' 
                },
                { 
                    postId: 3, 
                    userId: userId, 
                    title: 'Web Development', 
                    content: 'Building modern web applications with HTML, CSS, and JS.' 
                }
            ];
            resolve(posts);
        }, 1500);
    });
}

// Task C: Fetch Post Comments (with random failures)
function fetchPostComments(postId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Task F: Add random failure (30% chance of error)
            if (Math.random() < 0.3) {
                reject(new Error(`Failed to fetch comments for post ${postId}`));
                return;
            }
            
            const comments = [
                { 
                    commentId: 1, 
                    postId: postId, 
                    username: 'alice', 
                    comment: 'Great post! Thanks for sharing.' 
                },
                { 
                    commentId: 2, 
                    postId: postId, 
                    username: 'bob', 
                    comment: 'I learned a lot from this. Keep it up!' 
                },
                { 
                    commentId: 3, 
                    postId: postId, 
                    username: 'charlie', 
                    comment: 'Looking forward to more content like this.' 
                }
            ];
            resolve(comments);
        }, 2000);
    });
}

// Part 3: Sequential vs Parallel Fetching

// Task D: Sequential Fetching
async function fetchDataSequentially(userId) {
    console.log('Starting sequential fetch...');
    const startTime = Date.now();
    
    try {
        // Step 1: Fetch user profile
        const user = await fetchUserProfile(userId);
        console.log('User profile retrieved');
        
        // Step 2: Fetch user posts
        const posts = await fetchUserPosts(userId);
        console.log('Posts retrieved');
        
        // Step 3: Fetch comments for each post sequentially
        const postsWithComments = [];
        for (let i = 0; i < posts.length; i++) {
            try {
                const comments = await fetchPostComments(posts[i].postId);
                console.log(`Comments retrieved for post ${posts[i].postId}`);
                postsWithComments.push({
                    ...posts[i],
                    comments: comments
                });
            } catch (error) {
                console.error(`Error fetching comments for post ${posts[i].postId}:`, error.message);
                postsWithComments.push({
                    ...posts[i],
                    comments: [],
                    error: error.message
                });
            }
        }
        
        const endTime = Date.now();
        const duration = endTime - startTime;
        console.log(`Sequential fetch took ${duration}ms`);
        
        return {
            user,
            posts: postsWithComments,
            duration,
            type: 'sequential'
        };
        
    } catch (error) {
        console.error('Error in sequential fetch:', error.message);
        throw error;
    }
}

// Task E: Parallel Fetching
async function fetchDataInParallel(userId) {
    console.log('Starting parallel fetch...');
    const startTime = Date.now();
    
    try {
        // Fetch user profile and posts simultaneously
        const [user, posts] = await Promise.all([
            fetchUserProfile(userId),
            fetchUserPosts(userId)
        ]);
        console.log('User and posts retrieved simultaneously');
        
        // Fetch all comments for all posts in parallel
        const commentPromises = posts.map(post => 
            fetchPostComments(post.postId)
                .then(comments => ({ post, comments, error: null }))
                .catch(error => ({ post, comments: [], error: error.message }))
        );
        
        const postsWithComments = await Promise.all(commentPromises);
        console.log('All comments retrieved in parallel');
        
        const endTime = Date.now();
        const duration = endTime - startTime;
        console.log(`Parallel fetch took ${duration}ms`);
        
        return {
            user,
            posts: postsWithComments.map(item => ({
                ...item.post,
                comments: item.comments,
                error: item.error
            })),
            duration,
            type: 'parallel'
        };
        
    } catch (error) {
        console.error('Error in parallel fetch:', error.message);
        throw error;
    }
}

// Part 5: Main Function
async function getUserContent(userId, fetchType = 'sequential') {
    console.log('=== Fetching all user content ===');
    
    try {
        let data;
        if (fetchType === 'sequential') {
            data = await fetchDataSequentially(userId);
        } else {
            data = await fetchDataInParallel(userId);
        }
        
        console.log(`Step 1: User profile retrieved - ${data.user.name}`);
        console.log(`Step 2: Posts retrieved - ${data.posts.length} posts`);
        console.log('Step 3: Comments retrieved');
        
        return data;
        
    } catch (error) {
        console.error('Failed to fetch user content:', error.message);
        throw error;
    }
}

// Part 6: Display Results in HTML

// Task J: Format the Output
function displayResults(data, container) {
    container.innerHTML = '';
    
    // Display timing information
    const timeDiv = document.createElement('div');
    timeDiv.className = 'time-info';
    timeDiv.textContent = `${data.type.toUpperCase()} fetch completed in ${data.duration}ms`;
    container.appendChild(timeDiv);
    
    // Display user information
    const userDiv = document.createElement('div');
    userDiv.className = 'user-info';
    userDiv.innerHTML = `
        <h3>User Profile</h3>
        <p><strong>Name:</strong> ${data.user.name}</p>
        <p><strong>Email:</strong> ${data.user.email}</p>
        <p><strong>Username:</strong> ${data.user.username}</p>
        <p><strong>ID:</strong> ${data.user.id}</p>
    `;
    container.appendChild(userDiv);
    
    // Display posts with comments
    const postsDiv = document.createElement('div');
    postsDiv.innerHTML = '<h3>Posts</h3>';
    
    data.posts.forEach(post => {
        const postDiv = document.createElement('div');
        postDiv.className = 'post';
        
        let postHTML = `
            <h4>${post.title}</h4>
            <p>${post.content}</p>
        `;
        
        if (post.error) {
            postHTML += `<div class="error">Error loading comments: ${post.error}</div>`;
        } else {
            postHTML += `
                <div class="comments">
                    <h5>Comments (${post.comments.length}):</h5>
                    ${post.comments.map(comment => `
                        <div class="comment">
                            <strong>${comment.username}:</strong> ${comment.comment}
                        </div>
                    `).join('')}
                </div>
            `;
        }
        
        postDiv.innerHTML = postHTML;
        postsDiv.appendChild(postDiv);
    });
    
    container.appendChild(postsDiv);
}

function displayError(error, container) {
    container.innerHTML = `
        <div class="error">
            <h3>Error</h3>
            <p>${error.message}</p>
            <p>Please try again or check the console for details.</p>
        </div>
    `;
}

function showLoading(container, message) {
    container.innerHTML = `<p class="loading">${message}</p>`;
}

// Task I: Connect Buttons to Functions
document.getElementById('sequentialBtn').addEventListener('click', async () => {
    const resultsDiv = document.getElementById('results');
    showLoading(resultsDiv, 'Fetching data sequentially... This may take a while.');
    
    try {
        const data = await getUserContent(1, 'sequential');
        displayResults(data, resultsDiv);
    } catch (error) {
        displayError(error, resultsDiv);
    }
});

document.getElementById('parallelBtn').addEventListener('click', async () => {
    const resultsDiv = document.getElementById('results');
    showLoading(resultsDiv, 'Fetching data in parallel... This should be faster!');
    
    try {
        const data = await getUserContent(1, 'parallel');
        displayResults(data, resultsDiv);
    } catch (error) {
        displayError(error, resultsDiv);
    }
});

// Initialize
console.log('Promise Fetching Demo initialized');
console.log('Note: Comments have a 30% chance of failing to simulate real-world scenarios');