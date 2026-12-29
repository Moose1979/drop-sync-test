# pacha.py writes life.py, fix.py puts the general repairs on it, then the page: final/new.html
python3 pacha.py && python3 hi.py && python3 ../fix51/fix.py . final && cp rooms3.py final/ && python3 - <<'P' && python3 edges.py final && python3 page.py final && python3 hi_page.py final && cd final && python3 patch6.py $PWD/../base49.html $PWD/new.html
f='final/life.py';s=open(f).read();a="tr=sl&&vX.x<.999;";assert s.count(a)==1
open(f,'w').write(s.replace(a,"tr=sl&&vX.x<.999&&F!=5;")) # Pacha: the single picture hands over to the comb where it lies, nothing needs drawing four times
P
