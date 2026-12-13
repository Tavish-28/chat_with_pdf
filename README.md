1. So firstly I created a simple server with express
2. Than I updated the server to upload a document using the POST  method
3. the upload works side by side with "multer" which is used to capture the uploaded pdf to our folder . In my case it was "/upload" folder
4.  used various npm packages like : express, fs-> for the file handling ,multer , pdf-parse
5.  After which the multer saves all the pdf to my folder which increases the storaged so than I used the "unLinkSync" of pdf-parse which is used to delete the files which would be saved in my system
6.  Than Yay! I started with the chunking of the data
