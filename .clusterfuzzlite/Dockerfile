FROM gcr.io/oss-fuzz-base/base-builder-python@sha256:<DIGEST_FROM_ACTIONS_LOG>
RUN pip3 install --no-cache-dir atheris==2.3.0
COPY . $SRC/diva-sovereign-core
WORKDIR $SRC/diva-sovereign-core
COPY .clusterfuzzlite/build.sh $SRC/
