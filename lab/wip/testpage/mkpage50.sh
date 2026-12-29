# allnew.html -> site/blocks-test : test page first, then Pacha's screen on top
cd /tmp/claude-0/s/670453322674/scratchpad/tp && cp ../all/final/new.html allnew.html && rm -rf site && python3 mktest4.py allnew.html $PWD/site/blocks-test && python3 ../all/screen.py site/blocks-test/index.html site/x.html && mv site/x.html site/blocks-test/index.html
