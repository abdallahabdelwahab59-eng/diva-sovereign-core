FROM gcr.io/oss-fuzz-base/base-builder-python@sha256:93899036285751763d02f83416300051682a4526137f57198c2473594037664e
COPY . $SRC/diva-sovereign-core
WORKDIR $SRC/diva-sovereign-core
COPY .clusterfuzzlite/build.sh $SRC/
