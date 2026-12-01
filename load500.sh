#!/bin/bash
H="https://diva-core.com"
P="/api/health"
TOTAL=500
CONCURRENCY=25

echo "============================================================"
echo "  DIVA SOVEREIGN EDGE - REAL CONCURRENT BENCHMARK ($TOTAL REQ) "
echo "============================================================"
START=$(date +%s.%N)

seq 1 $TOTAL | xargs -n1 -P$CONCURRENCY -I{} curl -s -o /dev/null -w "%{http_code}\n" "$H$P" | sort | uniq -c

END=$(date +%s.%N)
DIFF=$(python3 -c "print(round($END - $START, 2))")
RPS=$(python3 -c "print(round($TOTAL / ($END - $START), 2))")

echo "------------------------------------------------------------"
echo "Total Real Network Requests : $TOTAL"
echo "Total Execution Time        : ${DIFF}s"
echo "Throughput (Requests/Sec)   : ${RPS} req/s"
echo "============================================================"
